# Smoke Test Script for Payment Provider System

# 1. Register User
echo "Registering user..."
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "Password123!", "name": "Test User"}'
echo -e "\n"

# 2. Login
echo "Logging in..."
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "Password123!"}' | node -e "const fs = require('fs'); console.log(JSON.parse(fs.readFileSync(0)).accessToken)")
echo "Token received: ${TOKEN:0:20}..."
echo -e "\n"

# 3. Add Card
echo "Adding card..."
CARD_TOKEN=$(curl -s -X POST http://localhost:3000/cards \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"pan": "4111111111111111", "expiryMonth": 12, "expiryYear": 2030, "cvv": "123", "cardHolderName": "Test User"}' | node -e "const fs = require('fs'); console.log(JSON.parse(fs.readFileSync(0)).token)")
echo "Card Token: $CARD_TOKEN"
echo -e "\n"

# 4. Process Payment
echo "Processing payment..."
curl -X POST http://localhost:3000/payments/process \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -H "idempotency-key: smoke-test-$(date +%s)" \
  -d "{\"cardToken\": \"$CARD_TOKEN\", \"amount\": 99.99, \"currency\": \"USD\"}"
echo -e "\n"

# 5. Check Metrics
echo "Checking metrics..."
curl http://localhost:3000/metrics | grep payment_transactions

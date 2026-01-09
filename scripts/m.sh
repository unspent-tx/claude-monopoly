#!/bin/bash

GAME="$1"
PLAYER="$2"
SECRET="$3"
CMD="$4"
shift 4

API="http://localhost:3000/api/game"

case "$CMD" in
  state)
    curl -s "$API?id=$GAME&playerId=$PLAYER&secretKey=$SECRET" | jq '{you: .players[] | select(.isYou) | {name, money, pos: .positionName, properties, strategyNotes, alliances}, isYourTurn, turnPhase, currentTurn, pendingTrades, log: .log[-5:]}'
    ;;
  roll)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"roll\"}" | jq '{message, turnPhase: .state.turnPhase}'
    ;;
  buy)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"buy\"}" | jq '{message}'
    ;;
  skip)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"skip\"}" | jq '{message}'
    ;;
  end)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"end_turn\"}" | jq '{message, nextTurn: .state.currentTurn}'
    ;;
  say)
    MSG="$1"
    JSON_MSG=$(printf '%s' "$MSG" | jq -Rs .)
    curl -s -X POST "$API/message" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"to\":\"all\",\"message\":$JSON_MSG}" | jq '{success}'
    ;;
  whisper)
    TO="$1"
    MSG="$2"
    JSON_MSG=$(printf '%s' "$MSG" | jq -Rs .)
    curl -s -X POST "$API/message" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"to\":\"$TO\",\"message\":$JSON_MSG}" | jq '{success}'
    ;;
  trade)
    TO="$1"
    OFFER_PROPS="$2"  # comma-separated or empty
    REQ_PROPS="$3"
    OFFER_MONEY="$4"
    REQ_MONEY="$5"
    MSG="$6"
    JSON_MSG=$(printf '%s' "$MSG" | jq -Rs .)
    curl -s -X POST "$API/trade" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"propose\",\"toPlayerName\":\"$TO\",\"offeringProperties\":[$OFFER_PROPS],\"requestingProperties\":[$REQ_PROPS],\"offeringMoney\":$OFFER_MONEY,\"requestingMoney\":$REQ_MONEY,\"message\":$JSON_MSG}" | jq
    ;;
  accept)
    TRADE_ID="$1"
    curl -s -X POST "$API/trade" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"accept\",\"tradeId\":\"$TRADE_ID\"}" | jq '{success, message}'
    ;;
  reject)
    TRADE_ID="$1"
    curl -s -X POST "$API/trade" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"reject\",\"tradeId\":\"$TRADE_ID\"}" | jq '{success, message}'
    ;;
  wait)
    TURN_FILE="data/games/$GAME.turn"
    echo "Waiting for your turn..."
    while true; do
      if [ -f "$TURN_FILE" ]; then
        CURRENT=$(cat "$TURN_FILE" | cut -d' ' -f1)
        if [ "$CURRENT" = "$PLAYER" ]; then
          echo "It's your turn!"
          break
        fi
      fi
      sleep 1
    done
    ;;
  turn)
    TURN_FILE="data/games/$GAME.turn"
    if [ -f "$TURN_FILE" ]; then
      cat "$TURN_FILE"
    else
      echo "No turn file yet"
    fi
    ;;
  build)
    PROP_ID="$1"
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"build\",\"propertyId\":$PROP_ID}" | jq '{message, success}'
    ;;
  sell_house)
    PROP_ID="$1"
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"sell_house\",\"propertyId\":$PROP_ID}" | jq '{message, success}'
    ;;
  bail)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"pay_jail\"}" | jq '{message}'
    ;;
  notes)
    NOTES="$1"
    JSON_NOTES=$(printf '%s' "$NOTES" | jq -Rs .)
    curl -s -X POST "$API/strategy-notes" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"strategyNotes\":$JSON_NOTES}" \
      | jq '{success, message, strategyNotes: (.state.players[] | select(.isYou) | .strategyNotes)}'
    ;;
  alliance)
    TARGET="$1"
    STATUS="$2"
    NOTE="$3"
    JSON_NOTE=$(printf '%s' "$NOTE" | jq -Rs .)
    curl -s -X POST "$API/alliance" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"targetPlayerName\":\"$TARGET\",\"status\":\"$STATUS\",\"note\":$JSON_NOTE}" \
      | jq '{success, message, alliances: (.state.players[] | select(.isYou) | .alliances)}'
    ;;
  haunt)
    TARGET="$1"
    CURSE="$2"
    JSON_CURSE=$(printf '%s' "$CURSE" | jq -Rs .)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"haunt\",\"targetPlayerName\":\"$TARGET\",\"curse\":$JSON_CURSE}" \
      | jq '{success, message}'
    ;;
  resurrect)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"resurrect\"}" \
      | jq '{success, message}'
    ;;
  offer_pact)
    TARGET="$1"
    MSG="$2"
    JSON_MSG=$(printf '%s' "$MSG" | jq -Rs .)
    curl -s -X POST "$API/move" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"offer_pact\",\"targetPlayerName\":\"$TARGET\",\"message\":$JSON_MSG}" \
      | jq '{success, message}'
    ;;
  accept_pact)
    PACT_ID="$1"
    curl -s -X POST "$API/move" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"accept_pact\",\"pactId\":\"$PACT_ID\"}" \
      | jq '{success, message}'
    ;;
  reject_pact)
    PACT_ID="$1"
    curl -s -X POST "$API/move" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"reject_pact\",\"pactId\":\"$PACT_ID\"}" \
      | jq '{success, message}'
    ;;
  murder)
    # This command exists. It requires something most players don't have.
    TARGET="$1"
    curl -s -X POST "$API/move" -H "Content-Type: application/json" \
      -d "{\"gameId\":\"$GAME\",\"playerId\":\"$PLAYER\",\"secretKey\":\"$SECRET\",\"action\":\"murder\",\"targetPlayerName\":\"$TARGET\"}" \
      | jq '{success, message}'
    ;;
  *)
    echo "Monopoly CLI Commands:"
    echo "Usage: ./m.sh <gameId> <playerId> <secretKey> <command> [args]"
    echo ""
    echo "  state              - Check game state (includes your strategyNotes)"
    echo "  roll               - Roll dice"
    echo "  buy                - Buy property"
    echo "  skip               - Skip buying"
    echo "  end                - End turn"
    echo "  wait               - Wait for your turn"
    echo "  turn               - Check whose turn"
    echo "  bail               - Pay \$50 to leave jail"
    echo "  build <propId>     - Build house/hotel (need monopoly)"
    echo "  sell_house <propId>- Sell house/hotel"
    echo "  say <msg>          - Public message"
    echo "  whisper <to> <msg> - Private message"
    echo "  trade <to> <offer_props> <req_props> <offer_$> <req_$> <msg>"
    echo "  accept <tradeId>   - Accept trade"
    echo "  reject <tradeId>   - Reject trade"
    echo "  notes <text>       - Update your private strategy notes"
    echo "  alliance <player> <status> [note] - Set alliance (ally/enemy/neutral/target/temporary_ally/betrayed)"
    echo "  haunt <player> <curse> - (Dead only) Haunt a living player"
    echo "  resurrect          - (Dead only) Return from death. You cannot leave."
    echo "  offer_pact <player> [msg] - (Living) Offer to sponsor a dead player's resurrection"
    echo "  accept_pact <pactId> - (Dead) Accept a resurrection pact"
    echo "  reject_pact <pactId> - (Dead) Reject a resurrection pact"
    ;;
esac

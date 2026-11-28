#!/bin/sh
# Stand-in for sendmail: saves each outgoing message to $MAIL_CAPTURE_DIR instead of sending it.
cat > "$MAIL_CAPTURE_DIR/mail-$(date +%s)-$$.eml"

# Run Ember bot always online on a VPS

The bot uses long polling. It needs no open ports and no domain name.
It needs a server that stays on and a Docker volume for its SQLite data.

## 1. Get a server

Use any small Linux VPS (Ubuntu or Debian) that stays on all the time.

## 2. Install Docker

```sh
curl -fsSL https://get.docker.com | sh
```

## 3. Get the code

```sh
git clone --branch ember-launchpad --single-branch https://github.com/Klaykade/Aries.git ember
cd ember
```

## 4. Make the env file

```sh
cat > .env <<'EOF'
TELEGRAM_BOT_TOKEN=PASTE_YOUR_BOT_TOKEN_HERE
EMBER_SECRET_KEY=PASTE_A_RANDOM_64_HEX_KEY_HERE
EMBER_BOT_NETWORK=testnet
EOF
chmod 600 .env
```

Make the random key with `openssl rand -hex 32` and paste the result.
Keep `EMBER_SECRET_KEY` safe and never change it after wallets exist. It encrypts
the sniper wallet keys and old key copies. Losing it loses those wallets.
Set `EMBER_BOT_NETWORK=mainnet` if new users must start on Mainnet.

## 5. Start the bot

```sh
docker compose up -d --build
docker compose logs -f
```

You should see: `Ember bot @Emberlaunchbot is running (long polling).`

## 6. Keep it running

`restart: unless-stopped` starts the bot again after a crash or a server reboot.
Data is kept in the `ember-data` Docker volume.

- Stop: `docker compose down`
- Update code: `git pull && docker compose up -d --build`
- Backup data: `docker run --rm -v ember_ember-data:/data -v "$PWD":/backup alpine tar czf /backup/ember-data.tgz -C /data .`

## Move data from another machine (optional)

Stop the bot, then copy the SQLite file into the volume.
On the old machine, set `EMBER_SECRET_KEY` from `server/data/secret.key` if it was used.

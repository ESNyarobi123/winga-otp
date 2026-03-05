/**
 * PM2 config for winga-otp on VPS.
 * Usage: pm2 start ecosystem.config.cjs && pm2 save && pm2 startup
 * .env in cwd is loaded by PM2 (env_file); put WINGA_OTP_API_KEY there.
 */
module.exports = {
  apps: [
    {
      name: 'winga-otp',
      script: 'src/index.js',
      cwd: __dirname,
      interpreter: 'node',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env_file: '.env',
      env: {
        NODE_ENV: 'production',
        PORT: 3100,
      },
    },
  ],
};

require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Web server for status check (essential for platforms like Render)
app.get('/', (req, res) => {
    res.send('Moderation Bot is online!');
});

app.listen(PORT, () => {
    console.log(`Web server listening on port ${PORT}.`);
});

const { Client, GatewayIntentBits, Collection } = require('discord.js');
const mongoose = require('mongoose');
const fs = require('node:fs');
const path = require('node:path');

// Client instance with standard moderation and utility intents
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.commands = new Collection();

// MongoDB Connection
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB connection established.'))
    .catch((err) => {
      console.error('MongoDB connection error:', err);
    });
} else {
  console.log('No MONGODB_URI found. Continuing without MongoDB (some DB-reliant features like logs and auto-role may fail).');
}

// Load Commands recursively
const commandsPath = path.join(__dirname, 'src/commands');
function loadCommands(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      loadCommands(filePath);
    } else if (file.endsWith('.js')) {
      const command = require(filePath);
      if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
      }
    }
  }
}
loadCommands(commandsPath);

// Load Events
const eventsPath = path.join(__dirname, 'src/events');
if (fs.existsSync(eventsPath)) {
  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
  }
}

// Global crash protection for transient Discord/DB/network errors
process.on('unhandledRejection', (reason) => {
  console.error('[PROCESS] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[PROCESS] Uncaught Exception:', err);
});

client.on('error', (err) => {
  console.error('[DISCORD] Client error:', err);
});

// Login
if (process.env.DISCORD_TOKEN) {
  client.login(process.env.DISCORD_TOKEN)
    .then(() => console.log('Discord client login request sent.'))
    .catch(err => console.error('Failed to log in to Discord:', err));
} else {
  console.warn('[WARNING] DISCORD_TOKEN is missing in .env. Bot client cannot start until you provide a token.');
}

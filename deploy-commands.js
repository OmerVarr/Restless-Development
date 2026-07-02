require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

const commands = [];
const commandsPath = path.join(__dirname, 'src/commands');

// Recursively load commands from nested subfolders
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
        commands.push(command.data.toJSON());
      } else {
        console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
      }
    }
  }
}

loadCommands(commandsPath);

if (!process.env.DISCORD_TOKEN) {
  console.warn('[WARNING] DISCORD_TOKEN is missing in .env file! Fill it to register commands.');
}
if (!process.env.CLIENT_ID) {
  console.warn('[WARNING] CLIENT_ID is missing in .env file! Fill it to register commands.');
}

if (process.env.DISCORD_TOKEN && process.env.CLIENT_ID) {
  const rest = new REST().setToken(process.env.DISCORD_TOKEN);

  (async () => {
    try {
      console.log(`Started refreshing ${commands.length} application (/) commands.`);
      
      const data = await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands },
      );
      
      console.log(`Successfully reloaded ${data.length} application (/) commands.`);
    } catch (error) {
      console.error(error);
    }
  })();
} else {
  console.log('Skipping command deployment because DISCORD_TOKEN and/or CLIENT_ID are not set in .env.');
}

const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Botun gecikme süresini ölçer.')
    .setDescriptionLocalization('en-US', 'Measures the latency of the bot.'),
  async execute(interaction) {
    const sent = await interaction.reply({ content: 'Pingleşiliyor...', fetchReply: true, ephemeral: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    await interaction.editReply(`🏓 Pong!\n• API Gecikmesi: \`${interaction.client.ws.ping}ms\`\n• Bot Gecikmesi: \`${latency}ms\``);
  },
};

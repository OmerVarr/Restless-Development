const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Botun gecikme süresini ve aktiflik durumunu ölçer.')
    .setDescriptionLocalization('en-US', 'Measures the latency and status of the bot.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.ManageMessages],
  async execute(interaction) {
    const sent = await interaction.reply({ content: 'Pingleşiliyor...', fetchReply: true, ephemeral: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    await interaction.editReply(`🏓 Pong!\n• API Gecikmesi: \`${interaction.client.ws.ping}ms\`\n• Bot Gecikmesi: \`${latency}ms\``);
  },
};

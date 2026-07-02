const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Bir kullanıcıyı sunucudan atar.')
    .setDescriptionLocalization('en-US', 'Kicks a user from the server.')
    .addUserOption(option => 
      option.setName('kullanici')
        .setNameLocalization('en-US', 'user')
        .setDescription('Atılacak kullanıcı.')
        .setDescriptionLocalization('en-US', 'The user to kick.')
        .setRequired(true))
    .addStringOption(option => 
      option.setName('sebep')
        .setNameLocalization('en-US', 'reason')
        .setDescription('Atılma sebebi.')
        .setDescriptionLocalization('en-US', 'The reason for kicking.'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  async execute(interaction) {
    const user = interaction.options.getUser('kullanici');
    const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      return interaction.reply({ content: 'Bu kullanıcı bu sunucuda bulunmuyor.', ephemeral: true });
    }

    if (!member.kickable) {
      return interaction.reply({ content: 'Bu kullanıcıyı atmaya yetkim yetmiyor veya benden daha üstte bir role sahip.', ephemeral: true });
    }

    try {
      await member.kick(reason);
      await interaction.reply({ content: `✅ **${user.tag}** başarıyla sunucudan atıldı. Sebep: *${reason}*` });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Kullanıcı atılırken bir hata oluştu.', ephemeral: true });
    }
  },
};

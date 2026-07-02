const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bir kullanıcıyı sunucudan yasaklar.')
    .setDescriptionLocalization('en-US', 'Bans a user from the server.')
    .addUserOption(option => 
      option.setName('kullanici')
        .setNameLocalization('en-US', 'user')
        .setDescription('Yasaklanacak kullanıcı.')
        .setDescriptionLocalization('en-US', 'The user to ban.')
        .setRequired(true))
    .addStringOption(option => 
      option.setName('sebep')
        .setNameLocalization('en-US', 'reason')
        .setDescription('Yasaklanma sebebi.')
        .setDescriptionLocalization('en-US', 'The reason for banning.'))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction) {
    const user = interaction.options.getUser('kullanici');
    const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (member && !member.bannable) {
      return interaction.reply({ content: 'Bu kullanıcıyı yasaklamaya yetkim yetmiyor veya benden daha üstte bir role sahip.', ephemeral: true });
    }

    try {
      await interaction.guild.members.ban(user.id, { reason });
      await interaction.reply({ content: `✅ **${user.tag}** başarıyla sunucudan yasaklandı. Sebep: *${reason}*` });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Kullanıcı yasaklanırken bir hata oluştu.', ephemeral: true });
    }
  },
};

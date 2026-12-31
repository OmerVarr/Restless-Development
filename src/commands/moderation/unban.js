const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Bir kullanıcının yasaklamasını kaldırır.')
    .setDescriptionLocalization('en-US', 'Unbans a user from the server.')
    .addStringOption(option => 
      option.setName('kullanici-id')
        .setNameLocalization('en-US', 'user-id')
        .setDescription('Yasaklaması kaldırılacak kullanıcının ID\'si.')
        .setDescriptionLocalization('en-US', 'The ID of the user to unban.')
        .setRequired(true))
    .addStringOption(option => 
      option.setName('sebep')
        .setNameLocalization('en-US', 'reason')
        .setDescription('Yasak kaldırma sebebi.')
        .setDescriptionLocalization('en-US', 'The reason for unbanning.'))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.BanMembers],
  async execute(interaction) {
    const userId = interaction.options.getString('kullanici-id');
    const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';

    try {
      await interaction.guild.members.unban(userId, reason);
      await interaction.reply({ content: `✅ **${userId}** ID'li kullanıcının yasaklaması başarıyla kaldırıldı. Sebep: *${reason}*` });

      const logEmbed = new EmbedBuilder()
        .setTitle('🔓 Yasak Kaldırıldı (Unban)')
        .setColor(0x2ECC71)
        .addFields(
          { name: 'Kullanıcı ID', value: `\`${userId}\``, inline: true },
          { name: 'Yetkili', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
          { name: 'Sebep', value: reason.slice(0, 1024), inline: false }
        )
        .setTimestamp();
      await sendLog(interaction.guild, 'securityLog', logEmbed);
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Yasaklama kaldırılırken bir hata oluştu. Lütfen ID\'nin doğruluğundan veya kullanıcının yasaklı olduğundan emin olun.', ephemeral: true });
    }
  },
};

const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../utils/logger');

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
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.BanMembers],
  async execute(interaction) {
    const user = interaction.options.getUser('kullanici');
    const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (user.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Kendinizi yasaklayamazsınız.', ephemeral: true });
    }
    if (user.id === interaction.client.user.id) {
      return interaction.reply({ content: '❌ Botu yasaklayamazsınız.', ephemeral: true });
    }
    if (user.id === interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ Sunucu sahibini yasaklayamazsınız.', ephemeral: true });
    }
    if (member && interaction.user.id !== interaction.guild.ownerId &&
        interaction.member.roles.highest.position <= member.roles.highest.position) {
      return interaction.reply({ content: '❌ Sizden yüksek veya aynı role sahip bir kullanıcıyı yasaklayamazsınız.', ephemeral: true });
    }

    if (member && !member.bannable) {
      return interaction.reply({ content: 'Bu kullanıcıyı yasaklamaya yetkim yetmiyor veya benden daha üstte bir role sahip.', ephemeral: true });
    }

    try {
      await interaction.guild.members.ban(user.id, { reason });
      await interaction.reply({ content: `✅ **${user.tag}** başarıyla sunucudan yasaklandı. Sebep: *${reason}*` });

      const logEmbed = new EmbedBuilder()
        .setTitle('🔨 Kullanıcı Yasaklandı (Ban)')
        .setColor(0xE74C3C)
        .addFields(
          { name: 'Yasaklanan', value: `${user.tag} (\`${user.id}\`)`, inline: true },
          { name: 'Yetkili', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
          { name: 'Sebep', value: reason.slice(0, 1024), inline: false }
        )
        .setTimestamp();
      await sendLog(interaction.guild, 'securityLog', logEmbed);
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Kullanıcı yasaklanırken bir hata oluştu.', ephemeral: true });
    }
  },
};

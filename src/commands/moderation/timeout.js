const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Bir kullanıcıya zaman aşımı (susturma) uygular veya kaldırır.')
    .setDescriptionLocalization('en-US', 'Applies or removes a timeout on a user.')
    .addUserOption(option =>
      option.setName('kullanici')
        .setNameLocalization('en-US', 'user')
        .setDescription('İşlem yapılacak kullanıcı.')
        .setDescriptionLocalization('en-US', 'The user to timeout.')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('sure')
        .setNameLocalization('en-US', 'duration')
        .setDescription('Zaman aşımı süresi.')
        .setDescriptionLocalization('en-US', 'Timeout duration.')
        .setRequired(true)
        .addChoices(
          { name: 'Zaman Aşımını Kaldır', value: 0 },
          { name: '1 Dakika', value: 1 },
          { name: '5 Dakika', value: 5 },
          { name: '10 Dakika', value: 10 },
          { name: '30 Dakika', value: 30 },
          { name: '1 Saat', value: 60 },
          { name: '6 Saat', value: 360 },
          { name: '1 Gün', value: 1440 },
          { name: '1 Hafta', value: 10080 }
        ))
    .addStringOption(option =>
      option.setName('sebep')
        .setNameLocalization('en-US', 'reason')
        .setDescription('İşlem sebebi.')
        .setDescriptionLocalization('en-US', 'Reason for the timeout.'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.ModerateMembers],
  async execute(interaction) {
    const user = interaction.options.getUser('kullanici');
    const minutes = interaction.options.getInteger('sure');
    const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: '❌ Bu kullanıcı bu sunucuda bulunmuyor.', ephemeral: true });
    }

    if (user.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Kendinize zaman aşımı uygulayamazsınız.', ephemeral: true });
    }
    if (user.id === interaction.client.user.id) {
      return interaction.reply({ content: '❌ Bota zaman aşımı uygulayamazsınız.', ephemeral: true });
    }
    if (user.id === interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ Sunucu sahibine zaman aşımı uygulayamazsınız.', ephemeral: true });
    }
    if (interaction.user.id !== interaction.guild.ownerId &&
        interaction.member.roles.highest.position <= member.roles.highest.position) {
      return interaction.reply({ content: '❌ Sizden yüksek veya aynı role sahip bir kullanıcıya zaman aşımı uygulayamazsınız.', ephemeral: true });
    }
    if (!member.moderatable) {
      return interaction.reply({ content: '❌ Bu kullanıcıya zaman aşımı uygulamaya yetkim yetmiyor veya benden daha üstte bir role sahip.', ephemeral: true });
    }

    try {
      const durationMs = minutes === 0 ? null : minutes * 60 * 1000;
      await member.timeout(durationMs, reason);

      if (minutes === 0) {
        await interaction.reply({ content: `✅ **${user.tag}** kullanıcısının zaman aşımı kaldırıldı. Sebep: *${reason}*` });
      } else {
        await interaction.reply({ content: `✅ **${user.tag}** kullanıcısına **${minutes} dakika** zaman aşımı uygulandı. Sebep: *${reason}*` });
      }

      const logEmbed = new EmbedBuilder()
        .setTitle(minutes === 0 ? '🔊 Zaman Aşımı Kaldırıldı' : '⏳ Zaman Aşımı Uygulandı (Timeout)')
        .setColor(minutes === 0 ? 0x2ECC71 : 0xE67E22)
        .addFields(
          { name: 'Kullanıcı', value: `${user.tag} (\`${user.id}\`)`, inline: true },
          { name: 'Yetkili', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
          { name: 'Süre', value: minutes === 0 ? 'Kaldırıldı' : `${minutes} dakika`, inline: true },
          { name: 'Sebep', value: reason.slice(0, 1024), inline: false }
        )
        .setTimestamp();

      await sendLog(interaction.guild, 'securityLog', logEmbed);
    } catch (error) {
      console.error('timeout error:', error);
      await interaction.reply({ content: '❌ Zaman aşımı uygulanırken bir hata oluştu.', ephemeral: true });
    }
  },
};

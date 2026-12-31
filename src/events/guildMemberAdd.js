const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');
const { sendLog } = require('../utils/logger');

const SUSPICIOUS_ACCOUNT_DAYS = 7;

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    try {
      const config = await GuildConfig.findOne({ guildId: member.guild.id });

      // --- Otomatik Rol ---
      if (config?.autoRoleId) {
        const role = member.guild.roles.cache.get(config.autoRoleId);
        if (role) {
          await member.roles.add(role).catch(err =>
            console.error(`autoRole verilemedi (${member.user.tag}):`, err)
          );
        }
      }

      const createdUnix = Math.floor(member.user.createdTimestamp / 1000);
      const accountAgeDays = (Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24);
      const isSuspicious = accountAgeDays < SUSPICIOUS_ACCOUNT_DAYS;

      // --- Yetkililere Özel: giris-log ---
      const joinLogEmbed = new EmbedBuilder()
        .setTitle('📥 Üye Katıldı')
        .setDescription(`${member} sunucuya katıldı.`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setColor(0x2ECC71)
        .addFields(
          { name: 'Kullanıcı', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
          { name: 'Üye Sayısı', value: `\`${member.guild.memberCount}\``, inline: true },
          { name: 'Hesap Oluşturma', value: `<t:${createdUnix}:F> (<t:${createdUnix}:R>)`, inline: false }
        )
        .setTimestamp();

      await sendLog(member.guild, 'girisLog', joinLogEmbed);

      // --- Şüpheli Hesap: supheli-log ---
      if (isSuspicious) {
        const suspiciousEmbed = new EmbedBuilder()
          .setTitle('⚠️ Şüpheli Hesap Tespit Edildi')
          .setDescription(`${member} hesabı **${Math.max(0, Math.floor(accountAgeDays))} günlük** olduğu için şüpheli olarak işaretlendi.`)
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .setColor(0xE67E22)
          .addFields(
            { name: 'Kullanıcı', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
            { name: 'Eşik Değeri', value: `\`${SUSPICIOUS_ACCOUNT_DAYS} gün\``, inline: true },
            { name: 'Hesap Oluşturma', value: `<t:${createdUnix}:F> (<t:${createdUnix}:R>)`, inline: false }
          )
          .setTimestamp();

        await sendLog(member.guild, 'supheliLog', suspiciousEmbed);
      }

      // --- İsteğe Bağlı: Herkese Açık Karşılama Kanalı ---
      if (config?.welcomeChannelId) {
        const channel = member.guild.channels.cache.get(config.welcomeChannelId);
        if (channel) {
          const welcomeEmbed = new EmbedBuilder()
            .setTitle('📥 Aramıza Hoş Geldin! / Welcome!')
            .setDescription(`Merhaba ${member}, **${member.guild.name}** sunucusuna hoş geldin!\nSeninle birlikte **${member.guild.memberCount}** kişi olduk. 🎉`)
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .setColor(0x2ECC71)
            .addFields(
              { name: 'Kullanıcı Adı', value: `${member.user.tag}`, inline: true },
              { name: 'Hesap Oluşturma Tarihi', value: `<t:${createdUnix}:R>`, inline: true }
            )
            .setTimestamp();

          await channel.send({ embeds: [welcomeEmbed] });
        }
      }
    } catch (error) {
      console.error('Error in guildMemberAdd event:', error);
    }
  },
};

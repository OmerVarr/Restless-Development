const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../models/GuildConfig');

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

      // --- Hoş Geldin Mesajı ---
      if (!config || !config.welcomeChannelId) return;

      const channel = member.guild.channels.cache.get(config.welcomeChannelId);
      if (!channel) return;

      const embed = new EmbedBuilder()
        .setTitle('📥 Aramıza Hoş Geldin! / Welcome!')
        .setDescription(`Merhaba ${member}, **Restless Development** sunucusuna hoş geldin!\nSeninle birlikte **${member.guild.memberCount}** kişi olduk. 🎉`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setColor(0x2ECC71)
        .addFields(
          { name: 'Kullanıcı Adı', value: `${member.user.tag}`, inline: true },
          { name: 'Hesap Oluşturma Tarihi', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
        )
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error('Error in guildMemberAdd event:', error);
    }
  },
};

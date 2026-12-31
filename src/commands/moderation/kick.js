const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../utils/logger');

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
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.KickMembers],
  async execute(interaction) {
    const user = interaction.options.getUser('kullanici');
    const reason = interaction.options.getString('sebep') || 'Sebep belirtilmedi.';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      return interaction.reply({ content: 'Bu kullanıcı bu sunucuda bulunmuyor.', ephemeral: true });
    }

    if (user.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Kendinizi sunucudan atamazsınız.', ephemeral: true });
    }
    if (user.id === interaction.client.user.id) {
      return interaction.reply({ content: '❌ Botu sunucudan atamazsınız.', ephemeral: true });
    }
    if (user.id === interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ Sunucu sahibini sunucudan atamazsınız.', ephemeral: true });
    }
    if (interaction.user.id !== interaction.guild.ownerId &&
        interaction.member.roles.highest.position <= member.roles.highest.position) {
      return interaction.reply({ content: '❌ Sizden yüksek veya aynı role sahip bir kullanıcıyı atamazsınız.', ephemeral: true });
    }

    if (!member.kickable) {
      return interaction.reply({ content: 'Bu kullanıcıyı atmaya yetkim yetmiyor veya benden daha üstte bir role sahip.', ephemeral: true });
    }

    try {
      await member.kick(reason);
      await interaction.reply({ content: `✅ **${user.tag}** başarıyla sunucudan atıldı. Sebep: *${reason}*` });

      const logEmbed = new EmbedBuilder()
        .setTitle('👢 Kullanıcı Atıldı (Kick)')
        .setColor(0xE67E22)
        .addFields(
          { name: 'Atılan', value: `${user.tag} (\`${user.id}\`)`, inline: true },
          { name: 'Yetkili', value: `${interaction.user} (\`${interaction.user.id}\`)`, inline: true },
          { name: 'Sebep', value: reason.slice(0, 1024), inline: false }
        )
        .setTimestamp();
      await sendLog(interaction.guild, 'securityLog', logEmbed);
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Kullanıcı atılırken bir hata oluştu.', ephemeral: true });
    }
  },
};

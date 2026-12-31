const { SlashCommandBuilder, PermissionFlagsBits, PermissionsBitField, EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('log-kanalları-kaldır')
    .setDescription('Kurulu log kategorisini ve tüm log kanallarını kaldırır.')
    .setDescriptionLocalization('en-US', 'Removes the log category and all created log channels.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.Administrator],
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;
    const botMember = guild.members.me;

    if (!botMember.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return interaction.editReply({
        content: '❌ Botun log kanallarını silebilmesi için `Manage Channels` (Kanalları Yönet) yetkisine ihtiyacı var.',
      });
    }

    try {
      const config = await GuildConfig.findOne({ guildId: guild.id });

      if (!config || (!config.logCategoryId && !config.logChannelId && !config.logs)) {
        return interaction.editReply({
          content: '⚠️ Bu sunucuda kurulu bir log sistemi bulunmuyor.',
        });
      }

      // Silinecek kanal ID'lerini tekilleştir
      const channelIds = new Set();
      if (config.logs) {
        const logsObj = typeof config.logs.toObject === 'function' ? config.logs.toObject() : config.logs;
        for (const id of Object.values(logsObj)) {
          if (id) channelIds.add(id);
        }
      }
      if (config.logChannelId) channelIds.add(config.logChannelId);

      let deletedChannels = 0;
      for (const id of channelIds) {
        const channel =
          guild.channels.cache.get(id) ||
          (await guild.channels.fetch(id).catch(() => null));
        if (channel) {
          await channel.delete('Log sistemi kaldırıldı (/log-kanalları-kaldır)').catch(err =>
            console.error(`[LOG] Failed to delete channel ${id}:`, err)
          );
          deletedChannels++;
        }
      }

      let categoryDeleted = false;
      if (config.logCategoryId) {
        const category =
          guild.channels.cache.get(config.logCategoryId) ||
          (await guild.channels.fetch(config.logCategoryId).catch(() => null));
        if (category) {
          await category.delete('Log sistemi kaldırıldı (/log-kanalları-kaldır)').catch(err =>
            console.error(`[LOG] Failed to delete category ${config.logCategoryId}:`, err)
          );
          categoryDeleted = true;
        }
      }

      // DB'de sadece log ayarlarını sıfırla (autoRoleId korunur)
      await GuildConfig.findOneAndUpdate(
        { guildId: guild.id },
        {
          logCategoryId: null,
          logChannelId: null,
          logRoleId: null,
          welcomeChannelId: null,
          logs: {
            komutLog: null,
            securityLog: null,
            girisLog: null,
            cikisLog: null,
            supheliLog: null,
            isimLog: null,
            rolLog: null,
            mesajLog: null,
            sesLog: null,
          },
        }
      );

      const embed = new EmbedBuilder()
        .setTitle('🗑️ Log Sistemi Kaldırıldı')
        .setColor(0xE74C3C)
        .addFields(
          { name: 'Silinen Log Kanalı', value: `\`${deletedChannels}\``, inline: true },
          { name: 'Kategori Silindi mi?', value: categoryDeleted ? 'Evet' : 'Zaten silinmiş / bulunamadı', inline: true }
        )
        .setFooter({ text: 'Otomatik rol ayarı (varsa) korundu. Yeniden kurmak için: /log-kanalları-kur' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Log Remove Error:', error);
      await interaction.editReply({ content: '❌ Log kanalları kaldırılırken bir hata oluştu!' });
    }
  },
};

const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, PermissionsBitField, EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const { LOG_CHANNELS } = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('log-kanalları-kur')
    .setDescription('Yetkililere özel log kategorisi ve 9 ayrı log kanalını otomatik oluşturur.')
    .setDescriptionLocalization('en-US', 'Automatically sets up a staff-only log category and all log channels.')
    .addRoleOption(option =>
      option.setName('rol')
        .setNameLocalization('en-US', 'role')
        .setDescription('Log kanallarını görmeye yetkili rol.')
        .setDescriptionLocalization('en-US', 'The role authorized to view the log channels.')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('giris-cikis-kanali')
        .setNameLocalization('en-US', 'welcome-channel')
        .setDescription('İsteğe bağlı: Herkese açık karşılama/veda kanalı.')
        .setDescriptionLocalization('en-US', 'Optional: Public welcome/goodbye channel.')
        .addChannelTypes(ChannelType.GuildText))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.Administrator],
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.options.getRole('rol');
    const welcomeChannelInput = interaction.options.getChannel('giris-cikis-kanali');
    const guild = interaction.guild;

    const botMember = guild.members.me;
    if (!botMember.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      return interaction.editReply({
        content: '❌ Botun log kanallarını oluşturabilmesi için `Manage Channels` (Kanalları Yönet) yetkisine ihtiyacı var.',
      });
    }

    try {
      // Eski kurulum varsa kullanıcıyı uyar
      const existing = await GuildConfig.findOne({ guildId: guild.id });
      if (existing?.logCategoryId) {
        const oldCat = guild.channels.cache.get(existing.logCategoryId);
        if (oldCat) {
          return interaction.editReply({
            content: '⚠️ Bu sunucuda zaten kurulu bir log kategorisi var. Yeniden kurmak için önce `/log-kanalları-kaldır` komutunu kullanın.',
          });
        }
      }

      // 1. Sadece yetkili rol & botun görebileceği kategori
      const permissionOverwrites = [
        {
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: role.id,
          allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory],
          deny: [PermissionsBitField.Flags.SendMessages],
        },
        {
          id: interaction.client.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.EmbedLinks,
            PermissionsBitField.Flags.ReadMessageHistory,
            PermissionsBitField.Flags.ManageChannels,
          ],
        },
      ];

      const category = await guild.channels.create({
        name: 'Sunucu Logları',
        type: ChannelType.GuildCategory,
        permissionOverwrites,
      });

      // 2. 9 ayrı log kanalını kategori altında oluştur (izinleri kategoriden devralır)
      const createdLogs = {};
      const channelLines = [];

      for (const item of LOG_CHANNELS) {
        const ch = await guild.channels.create({
          name: item.name,
          type: ChannelType.GuildText,
          parent: category.id,
        });
        createdLogs[item.key] = ch.id;
        channelLines.push(`• ${ch}`);
      }

      // 3. Veritabanına kaydet
      await GuildConfig.findOneAndUpdate(
        { guildId: guild.id },
        {
          logCategoryId: category.id,
          logChannelId: createdLogs.mesajLog,
          logRoleId: role.id,
          welcomeChannelId: welcomeChannelInput ? welcomeChannelInput.id : null,
          logs: createdLogs,
        },
        { upsert: true, new: true }
      );

      const embed = new EmbedBuilder()
        .setTitle('✅ Log Sistemi Başarıyla Kuruldu')
        .setColor(0x2ECC71)
        .addFields(
          { name: '📁 Kategori', value: `**${category.name}**`, inline: true },
          { name: '🛡️ Yetkili Rol', value: `${role}`, inline: true },
          {
            name: '👋 Herkese Açık Karşılama Kanalı',
            value: welcomeChannelInput ? `${welcomeChannelInput}` : '*Ayarlanmadı (giriş/çıkış yalnızca yetkililere özel)*',
            inline: false,
          },
          { name: `📋 Oluşturulan Kanallar (${LOG_CHANNELS.length})`, value: channelLines.join('\n') }
        )
        .setFooter({ text: 'Log kanallarını kaldırmak için: /log-kanalları-kaldır' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Log Setup Error:', error);
      await interaction.editReply({ content: '❌ Log kanalları oluşturulurken bir hata oluştu!' });
    }
  },
};

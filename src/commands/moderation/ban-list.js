const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban-list')
    .setDescription('Sunucuda yasaklı olan kullanıcıları listeler.')
    .setDescriptionLocalization('en-US', 'Lists banned users in the server.')
    .addIntegerOption(option =>
      option.setName('sayfa')
        .setNameLocalization('en-US', 'page')
        .setDescription('Görüntülenecek sayfa numarası.')
        .setDescriptionLocalization('en-US', 'Page number to display.')
        .setMinValue(1)
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.BanMembers],
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const bans = await interaction.guild.bans.fetch();

      if (bans.size === 0) {
        return interaction.editReply({
          content: '✅ Bu sunucuda yasaklı kullanıcı bulunmuyor.',
        });
      }

      const perPage = 10;
      const banArray = [...bans.values()];
      const totalPages = Math.ceil(banArray.length / perPage);
      const requestedPage = interaction.options.getInteger('sayfa') || 1;
      const page = Math.min(requestedPage, totalPages);

      const start = (page - 1) * perPage;
      const pageItems = banArray.slice(start, start + perPage);

      const description = pageItems
        .map((ban, index) => {
          const reason = ban.reason || 'Sebep belirtilmedi.';
          const truncatedReason = reason.length > 80 ? `${reason.slice(0, 77)}...` : reason;
          return `**${start + index + 1}.** ${ban.user.tag} (\`${ban.user.id}\`)\n└ Sebep: *${truncatedReason}*`;
        })
        .join('\n\n');

      const embed = new EmbedBuilder()
        .setTitle(`🔨 Yasaklı Kullanıcı Listesi (${bans.size})`)
        .setDescription(description)
        .setColor(0xE74C3C)
        .setFooter({ text: `Sayfa ${page} / ${totalPages} • ${interaction.guild.name}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('ban-list error:', error);
      await interaction.editReply({
        content: '❌ Yasaklı listesi alınırken bir hata oluştu. Botun `Ban Members` yetkisi olduğundan emin olun.',
      });
    }
  },
};

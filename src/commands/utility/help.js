const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Tüm kullanılabilir moderasyon ve yönetim komutlarını listeler.')
    .setDescriptionLocalization('en-US', 'Lists all available moderation and management commands.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.ManageMessages],
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle(`🛡️ ${interaction.guild.name} - Yardım Menüsü`)
      .setDescription('Yetkililerin kullanabileceği güncel moderasyon ve yönetim komutları:')
      .setColor(0x0099FF)
      .addFields(
        {
          name: '🔨 Moderasyon Komutları',
          value: [
            '`/ban` — Bir kullanıcıyı sunucudan yasaklar. *(Üyeleri Yasakla)*',
            '`/unban` — ID ile bir kullanıcının yasağını kaldırır. *(Üyeleri Yasakla)*',
            '`/ban-list` — Yasaklı kullanıcıları listeler. *(Üyeleri Yasakla)*',
            '`/kick` — Bir kullanıcıyı sunucudan atar. *(Üyeleri At)*',
            '`/timeout` — Kullanıcıya zaman aşımı uygular veya kaldırır. *(Üyelere Zaman Aşımı Uygula)*',
            '`/clear` — Belirtilen miktarda mesajı siler (1-100). *(Mesajları Yönet)*',
          ].join('\n'),
        },
        {
          name: '⚙️ Kurulum ve Duyuru Komutları',
          value: [
            '`/log-kanalları-kur` — Yetkililere özel log kategorisini ve 9 log kanalını kurar. *(Yönetici)*',
            '`/log-kanalları-kaldır` — Kurulu log kategorisini ve tüm log kanallarını kaldırır. *(Yönetici)*',
            '`/set-autorole` — Yeni üyelere otomatik verilecek rolü ayarlar. *(Yönetici)*',
            '`/rol-yetki ekle|kaldır|liste` — Moderasyon komutlarını kullanabilecek rolleri yönetir. *(Yönetici)*',
            '`/duyuru` — Belirtilen kanala duyuru veya embed gönderir. *(Yönetici)*',
          ].join('\n'),
        },
        {
          name: '📊 Sistem Komutları',
          value: [
            '`/ping` — Botun aktiflik ve gecikme durumunu ölçer. *(Mesajları Yönet)*',
            '`/help` — Bu yardım menüsünü gösterir. *(Mesajları Yönet)*',
          ].join('\n'),
        }
      )
      .setFooter({ text: 'Tüm komutlar yalnızca yetkili kullanıcılar tarafından kullanılabilir.' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

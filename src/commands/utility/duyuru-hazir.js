const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('duyuru-hazir')
    .setDescription('Hazır bilgilendirme şablonlarından birini kanala gönderir.')
    .setDescriptionLocalization('en-US', 'Sends a pre-defined information template to a channel.')
    .addChannelOption(option => 
      option.setName('kanal')
        .setNameLocalization('en-US', 'channel')
        .setDescription('Şablonun gönderileceği kanal.')
        .setDescriptionLocalization('en-US', 'The channel to send the template to.')
        .setRequired(true))
    .addStringOption(option => 
      option.setName('sablon')
        .setNameLocalization('en-US', 'template')
        .setDescription('Gönderilecek şablon.')
        .setDescriptionLocalization('en-US', 'The template to send.')
        .setRequired(true)
        .addChoices(
          { name: 'Kurallar (Rules)', value: 'kurallar' },
          { name: 'RestlessDev Bilgilendirme', value: 'restlessdev' },
          { name: 'Bilgi (Information)', value: 'bilgi' },
          { name: 'Kullanım Şartları (Terms & Services)', value: 'terms' }
        ))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const channel = interaction.options.getChannel('kanal');
    const template = interaction.options.getString('sablon');

    let embed = new EmbedBuilder().setTimestamp();

    if (template === 'kurallar') {
      embed
        .setTitle('📜 Sunucu Kuralları / Server Rules')
        .setDescription(
          '**1.** Sunucu içerisinde diğer üyelere karşı saygılı olun. Hakaret, küfür ve argo kullanımı yasaktır.\n' +
          '**2.** Spam, flood ve gereksiz etiketleme yapmaktan kaçının.\n' +
          '**3.** Reklam yapmak (DM dahil) kesinlikle yasaktır ve kalıcı yasaklanma sebebidir.\n' +
          '**4.** Din, dil, ırk, mezhep ve siyaset konularında tartışma yaratmak yasaktır.\n' +
          '**5.** NSFW, cinsel içerik veya yasa dışı paylaşımlar yapmak kesinlikle yasaktır.\n\n' +
          '*Lütfen sunucu huzurunu bozacak davranışlardan kaçının. Kurallara uymayanları yetkililere bildirebilirsiniz.*'
        )
        .setColor(0xE74C3C);
    } 
    else if (template === 'restlessdev') {
      embed
        .setTitle('🚀 Restless Development')
        .setDescription(
          '**Restless Development** olarak topluluğumuza ve müşterilerimize en kaliteli hizmeti sunmak için buradayız.\n\n' +
          '**Neler Yapıyoruz?**\n' +
          '• Özelleştirilmiş Discord Bot Geliştirme (Mesai takip, moderasyon, ticket vb.)\n' +
          '• Web Geliştirme ve Entegrasyon Çözümleri\n' +
          '• FiveM Sunucu Optimizasyon ve Paket Geliştirme Hizmetleri\n' +
          '• Sistem ve Altyapı Yönetimi Desteği\n\n' +
          'Hizmetlerimiz hakkında bilgi almak veya sipariş oluşturmak için destek kanallarını kullanabilirsiniz.'
        )
        .setColor(0x3498DB);
    } 
    else if (template === 'bilgi') {
      embed
        .setTitle('ℹ️ Bilgilendirme / Information')
        .setDescription(
          'Restless Development sunucusuna hoş geldiniz!\n\n' +
          '**Destek Talebi Oluşturma:**\n' +
          'Hizmet satın almak veya destek almak için destek kanallarından bir talep açabilirsiniz.\n\n' +
          '**Duyurular:**\n' +
          'Gelişmelerden ve güncellemelerden anında haberdar olmak için duyuru kanallarını takipte kalın.'
        )
        .setColor(0xF1C40F);
    } 
    else if (template === 'terms') {
      embed
        .setTitle('📝 Kullanım Şartları / Terms & Services')
        .setDescription(
          'Restless Development hizmetlerinden yararlanan tüm kullanıcılar aşağıdaki şartları kabul etmiş sayılır:\n\n' +
          '**1. İade Politikası:** Dijital ürün ve hizmetlerimizde, teslimat yapıldıktan sonra iade yapılmamaktadır.\n' +
          '**2. Kullanım Hakları:** Satın alınan yazılım ve botlar sadece satın alan sunucuda/kişide geçerlidir, üçüncü şahıslarla paylaşılamaz veya satılamaz.\n' +
          '**3. Güncelleme Desteği:** Teslim edilen ürünlerin hata/bug düzeltmeleri ücretsiz yapılır ancak yeni özellik talepleri ek ücrete tabidir.\n' +
          '**4. Kötüye Kullanım:** Hizmetlerimizin veya botlarımızın Discord kurallarına aykırı şekilde kullanılması durumunda lisans iptal edilebilir.'
        )
        .setColor(0x9B59B6);
    }

    try {
      await channel.send({ embeds: [embed] });
      await interaction.reply({ content: `✅ ${template} şablonu ${channel} kanalına başarıyla gönderildi.`, ephemeral: true });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Şablon gönderilirken bir hata oluştu. Kanal erişim izinlerini kontrol edin.', ephemeral: true });
    }
  },
};

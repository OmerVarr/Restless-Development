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
          { name: 'RestlessDev Bilgilendirme', value: 'restlessdev' },
          { name: 'Bilgi (Information)', value: 'bilgi' },
          { name: 'Terms of Service', value: 'tos' },
          { name: 'Genel Kurallar', value: 'kurallar' }
        ))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const channel = interaction.options.getChannel('kanal');
    const template = interaction.options.getString('sablon');

    let embed = new EmbedBuilder().setTimestamp();

    if (template === 'restlessdev') {
      embed
        .setTitle('ℹ️ RESTLESS DEVELOPMENT | ABOUT & FAQ')
        .setDescription(
          '**🏢 ┃ 𝐇𝐚𝐤𝐤ı𝐦ı𝐳𝐝𝐚**\n' +
          '🌐 ┃ Restless Development, FiveM toplulukları ve sunucu yönetimleri için optimize edilmiş, yüksek performanslı ve güvenilir Discord bot altyapıları geliştiren bağımsız bir yazılım projesidir.\n\n' +
          '🛡️ ┃ **Güven ve Şeffaflık:** Topluluklardaki güvenlik endişelerini gidermek adına sistemlerimizi tamamen açık kaynak kodlu olarak geliştirmekteyiz. Kodlarımızı inceleyebilir, sunucunuza kurarken aklınızda hiçbir soru işareti kalmamasını sağlayabilirsiniz.\n\n' +
          '👑 ┃ **Kurucu:** @restless\n\n' +
          '**❓ ┃ 𝐒ı𝐤𝐜̧𝐚 𝐒𝐨𝐫𝐮𝐥𝐚𝐧 𝐒𝐨𝐫𝐮𝐥𝐚𝐫 (𝐅𝐀𝐐)**\n' +
          '📌 ┃ **Satışlar ve Lisanslama Nasıl Yapılıyor?**\n' +
          'Geliştirdiğimiz profesyonel sistemler, sunucunuza özel whitelist (beyaz liste) abonelik modeli ile lisanslanır. Ödemelerinizi güvenli adımlar üzerinden tamamlayarak aylık aboneliğinizi başlatabilirsiniz.\n\n' +
          '🆓 ┃ **Deneme Süresi Var mı?**\n' +
          'Evet! Sistemlerimizin kalitesini ve optimize yapısını kendi sunucunuzda bizzat test edebilmeniz için tüm yeni kullanıcılarımıza 1 haftalık ücretsiz deneme süresi tanımlıyoruz.\n\n' +
          '💻 ┃ **Botların Altyapısı Kime Ait?**\n' +
          'Tüm bot projelerimiz, en güncel Discord entegrasyonları (discord.js v14) kullanılarak tamamen sıfırdan ve Restless Development bünyesinde geliştirilmiştir. Hazır, çalıntı veya sızdırılmış (leak) hiçbir altyapı kesinlikle kullanılmaz.\n\n' +
          '🤖 ┃ **Botların Altyapısını / Kaynak Kodunu Satın Alabilir miyim?**\n' +
          'Hayır, projelerimizin altyapı satışı kesinlikle yapılmamaktadır. Hizmetlerimiz tamamen kurulumu yapılmış, optimize edilmiş ve 7/24 kesintisiz hosting (Render/MongoDB altyapısıyla) sağlanmış şekilde "kullanıma hazır servis" olarak teslim edilir.\n\n' +
          '🚚 ┃ **Botlar Nasıl Teslim Ediliyor?**\n' +
          '🎫┃ TICKETS kanalı üzerinden bir talep oluşturduğunuzda, ekibimiz sunucunuzun kurulumunu saniyeler içinde tamamlar ve botu 7/24 aktif şekilde teslim eder.\n\n' +
          '⚡ Restless Development, topluluğunuza profesyonellik ve maksimum performans katmak için burada!'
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
    else if (template === 'tos') {
      embed
        .setTitle('⚖️ RESTLESS DEVELOPMENT | TERMS OF SERVICE')
        .setDescription(
          'Merhaba 👋\n' +
          'Aşağıda yer alan hizmet koşulları, Restless Development tarafından sunulan bot servislerinden yararlanan tüm kullanıcılar ve sunucular için geçerlidir. Sunulan bot hizmetini satın almanız veya sunucunuzda aktif etmeniz, bu koşulları tamamen kabul ettiğiniz anlamına gelir.\n\n' +
          '**𝟏 ┃ 𝐆𝐞𝐧𝐞𝐥 𝐇𝐢𝐳𝐦𝐞𝐭 𝐯𝐞 𝐋𝐢𝐬𝐚𝐧𝐬𝐥𝐚𝐦𝐚**\n' +
          '📅 ┃ **Abonelik Süresi:** Satın alınan bot hizmeti, teslimat tarihinden itibaren 30 gün boyunca geçerlidir.\n' +
          '💳 ┃ **Ödeme Döngüsü:** Hizmet bedelleri aylık (30 günde bir) olarak tahsil edilir.\n' +
          '⏳ ┃ **Esnek Ödeme Süresi:** Süresi biten servisler için +3 gün ek ödeme süresi tanınır. 33. günün sonunda ödeme yapılmaması durumunda bot deaktif edilir.\n' +
          '🏠 ┃ **Sunucu Lisansı:** Belirlenen fiyatlar yalnızca tek bir Discord sunucusu için geçerlidir. Birden fazla sunucu için yapılan alımlarda özel indirimler uygulanır.\n\n' +
          '**𝟐 ┃ 𝐎̈𝐳𝐞𝐥 𝐆𝐞𝐥𝐢𝐬̧𝐭𝐢𝐫𝐦𝐞 𝐯𝐞 𝐄𝐤𝐬𝐭𝐫𝐚𝐥𝐚𝐫**\n' +
          '⚙️ ┃ **Standart Teslimat:** Botlar, ilgili paketin temel ve optimize edilmiş özellikleri ile anahtar teslim sunulur.\n' +
          '✨ ┃ **Özel Talepler:** Standart paket dışındaki ekstra komut, buton, entegrasyon veya özel tasarım istekleri, tek seferlik ek ücretlendirmeye tabidir.\n\n' +
          '**𝟑 ┃ 𝐊𝐮𝐥𝐥𝐚𝐧ı𝐜ı 𝐒𝐨𝐫𝐮𝐦𝐥𝐮𝐥𝐮𝐤𝐥𝐚𝐫ı**\n' +
          '📌 ┃ **Yasal Uyumluluk:** Kullanıcı, botu yasalara ve Discord Topluluk Kurallarına uygun şekilde kullanmakla yükümlüdür.\n' +
          '🛡️ ┃ **Güvenlik:** Botun kötüye kullanımı veya kullanıcı kaynaklı oluşabilecek güvenlik zafiyetlerinde (token sızdırılması vb.) hizmet sağlayıcı sorumluluk kabul etmez.\n\n' +
          '**𝟒 ┃ 𝐈̇𝐚𝐝𝐞 𝐯𝐞 𝐈̇𝐩𝐭𝐚𝐥 𝐒̧𝐚𝐫𝐭𝐥𝐚𝐫ı**\n' +
          '❌ ┃ **Dijital Ürün İadesi:** Sunulan hizmet dijital altyapı ve kurulum içerdiğinden, hizmet sağlayıcı tarafından teknik bir kusur yaşanmadığı sürece iade yapılmamaktadır.\n' +
          '⏹️ ┃ **İptal Durumu:** Abonelik yenilenmediği takdirde, hizmet süresi sonunda sistem otomatik olarak sonlandırılır.\n\n' +
          '**𝟓 ┃ 𝐃𝐞𝐠̆𝐢𝐬̧𝐢𝐤𝐥𝐢𝐤 𝐇𝐚𝐤𝐤ı**\n' +
          '✍️ ┃ **Güncelleme:** Restless Development, gerekli gördüğü durumlarda hizmet koşullarını revize etme hakkını saklı tutar. Güncel şartları takip etmek kullanıcının sorumluluğundadır.\n\n' +
          '⚡ @everyone ⚡\n\n' +
          '💎 Restless Development ile çalışan herkes, kesintisiz ve yüksek performanslı hizmetin tadını çıkarır.'
        )
        .setColor(0x5865F2);
    }
    else if (template === 'kurallar') {
      embed
        .setTitle('📜 RESTLESS DEVELOPMENT | GENERAL RULES')
        .setDescription(
          'Restless Development topluluğuna hoş geldiniz! Aşağıda yer alan kurallar, sunucumuzun düzenli, güvenli ve saygılı bir yazılım/geliştirici ortamı olarak kalması için geçerlidir. Sunucuya katılan tüm üyelerin bu kurallara uyması zorunludur.\n\n' +
          '**𝟏 ┃ 𝐒𝐚𝐲𝐠ı 𝐯𝐞 𝐔𝐬𝐥𝐮𝐩**\n' +
          '💬 ┃ Tüm üyelere karşı nazik, anlayışlı ve profesyonel olun. Küfür, hakaret, kışkırtma, nefret söylemi ve her türlü ayrımcılık kesinlikle yasaktır.\n\n' +
          '**𝟐 ┃ 𝐑𝐞𝐤𝐥𝐚𝐦 𝐯𝐞 𝐓𝐚𝐧ı𝐭ı𝐦**\n' +
          '🚫 ┃ Sunucu içi kanallarda veya üyelerin özel mesajları (DM) üzerinden başka sunucu, platform, web sitesi ya da servislerin reklamını yapmak yasaktır.\n\n' +
          '**𝟑 ┃ 𝐒𝐩𝐚𝐦, 𝐅𝐥𝐨𝐨𝐝 𝐯𝐞 𝐄𝐭𝐢𝐤𝐞𝐭𝐥𝐞𝐦𝐞**\n' +
          '🛑 ┃ Sohbet kanallarında sürekli aynı mesajı atmak, harf/emoji uzatmak ve gereksiz yere Admin, Manager veya Developer rollerini etiketlemek yasaktır. Destek için sadece ilgili yetkilileri bilgilendirin.\n\n' +
          '**𝟒 ┃ 𝐃𝐨𝐠̆𝐫𝐮 𝐊𝐚𝐧𝐚𝐥 𝐊𝐮𝐥𝐥𝐚𝐧ı𝐦ı**\n' +
          '📍 ┃ Her kanalı yalnızca amacına uygun şekilde kullanın. Bot komutlarını sohbet kanallarında kullanmak yerine sadece 🤖┃ BOT-COMMANDS kanalını tercih edin.\n\n' +
          '**𝟓 ┃ 𝐓𝐢𝐜𝐚𝐫𝐞𝐭 𝐯𝐞 𝐒𝐚𝐭ı𝐬̧ 𝐏𝐨𝐥𝐢𝐭𝐢𝐤𝐚𝐬ı**\n' +
          '💼 ┃ Sunucu içerisinde yalnızca Restless Development tarafından onaylanmış ve doğrulanmış hizmetlerin satışı yapılabilir. Üyeler arası izinsiz ticaret, takas veya reklam yasaktır.\n\n' +
          '**𝟔 ┃ 𝐆𝐮̈𝐯𝐞𝐧𝐥𝐢𝐤 𝐯𝐞 𝐆𝐢𝐳𝐥𝐢𝐥𝐢𝐤**\n' +
          '🔐 ┃ Hiçbir üyenin kişisel verisini (isim, IP, konum vb.) paylaşmayın. Kendi güvenliğiniz için bot tokenı, şifre veya hassas kod bloklarınızı yetkililer dahil kimseyle açık kanallarda paylaşmayınız.\n\n' +
          '**𝟕 ┃ 𝐃𝐞𝐬𝐭𝐞𝐤 𝐓𝐚𝐥𝐞𝐩𝐥𝐞𝐫𝐢**\n' +
          '🎫 ┃ Teknik bir sorun yaşadığınızda veya hizmet almak istediğinizde lütfen 🎫┃ TICKETS kanalını kullanarak talep açın. Yetkililerimiz en kısa sürede dönüş sağlayacaktır.\n\n' +
          '**𝟖 ┃ 𝐊𝐮𝐫𝐚𝐥 𝐆𝐮̈𝐧𝐜𝐞𝐥𝐥𝐞𝐦𝐞𝐥𝐞𝐫𝐢**\n' +
          '✍️ ┃ Yönetim, kuralları önceden haber vermeksizin değiştirme hakkını saklı tutar. Sunucuda aktif olan herkes güncel kuralları takip etmekle yükümlüdür.\n\n' +
          '⚠️ ┃ **Önemli Uyarı:** Kuralları ihlal eden kullanıcılar, ihlalin boyutuna göre uyarı almaksızın susturulabilir (mute), sunucudan uzaklaştırılabilir (kick) veya tamamen engellenebilir (ban).\n\n' +
          '🛠️ Restless Development ekibi olarak adil, profesyonel ve güvenli bir ortam sunmak en büyük önceliğimizdir. İyi sohbetler ve keyifli geliştirmeler dileriz!'
        )
        .setColor(0xE74C3C);
    } else {
      return interaction.reply({ content: '❌ Geçersiz şablon seçildi.', ephemeral: true });
    }

    // Kanal tipi kontrolü - sadece mesaj gönderilebilen kanallar
    const { ChannelType } = require('discord.js');
    if (![ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(channel.type)) {
      return interaction.reply({
        content: `❌ **${channel}** bir metin veya duyuru kanalı değil. Lütfen geçerli bir kanal seçin.`,
        ephemeral: true,
      });
    }

    try {
      // Botun o kanaldaki izinlerini kontrol et
      const botMember = interaction.guild.members.me;
      const perms = channel.permissionsFor(botMember);

      if (!perms.has('SendMessages')) {
        return interaction.reply({
          content: `❌ Botun **${channel}** kanalında \`Send Messages\` (Mesaj Gönder) yetkisi yok.`,
          ephemeral: true,
        });
      }
      if (!perms.has('EmbedLinks')) {
        return interaction.reply({
          content: `❌ Botun **${channel}** kanalında \`Embed Links\` (Bağlantı Göm) yetkisi yok.`,
          ephemeral: true,
        });
      }

      await channel.send({ embeds: [embed] });
      await interaction.reply({ content: `✅ **${template}** şablonu ${channel} kanalına başarıyla gönderildi.`, ephemeral: true });
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: `❌ Şablon gönderilemedi.\n\`\`\`${error.message}\`\`\``,
        ephemeral: true,
      });
    }
  },
};

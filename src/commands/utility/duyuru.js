const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('duyuru')
    .setDescription('Belirtilen kanala duyuru gönderir.')
    .setDescriptionLocalization('en-US', 'Sends an announcement to the specified channel.')
    .addChannelOption(option => 
      option.setName('kanal')
        .setNameLocalization('en-US', 'channel')
        .setDescription('Duyurunun gönderileceği kanal.')
        .setDescriptionLocalization('en-US', 'The channel to send the announcement to.')
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(true))
    .addStringOption(option => 
      option.setName('mesaj')
        .setNameLocalization('en-US', 'message')
        .setDescription('Duyuru içeriği (Yeni satır için \\n kullanabilirsiniz).')
        .setDescriptionLocalization('en-US', 'The announcement content (use \\n for newline).')
        .setRequired(true))
    .addStringOption(option => 
      option.setName('baslik')
        .setNameLocalization('en-US', 'title')
        .setDescription('Duyuru başlığı (Embed formatı için).')
        .setDescriptionLocalization('en-US', 'The announcement title (for embed format).'))
    .addStringOption(option => 
      option.setName('renk')
        .setNameLocalization('en-US', 'color')
        .setDescription('Embed rengi (Hex Kodu, örn: #FF5733).')
        .setDescriptionLocalization('en-US', 'Embed color (Hex code, e.g.: #FF5733)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false),
  requiredPermissions: [PermissionFlagsBits.Administrator],
  async execute(interaction) {
    const channel = interaction.options.getChannel('kanal');
    const message = interaction.options.getString('mesaj').replace(/\\n/g, '\n');
    const title = interaction.options.getString('baslik');
    const colorInput = interaction.options.getString('renk') || '#0099FF';

    try {
      if (title) {
        const cleanedColor = colorInput.startsWith('#') ? colorInput.slice(1) : colorInput;
        const embedColor = parseInt(cleanedColor, 16) || 0x0099FF;
        
        const embed = new EmbedBuilder()
          .setTitle(title)
          .setDescription(message)
          .setColor(embedColor)
          .setTimestamp();
        
        await channel.send({ embeds: [embed] });
      } else {
        await channel.send({ content: message });
      }
      await interaction.reply({ content: `✅ Duyuru ${channel} kanalına başarıyla gönderildi.`, ephemeral: true });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'Duyuru gönderilirken bir hata oluştu. Kanal erişim izinlerini kontrol edin.', ephemeral: true });
    }
  },
};

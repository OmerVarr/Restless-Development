const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('satınalım')
    .setDescription('Yeni bir satın alım kaydı oluşturur.')
    .setDescriptionLocalization('en-US', 'Creates a new purchase record.')
    .addUserOption(option =>
      option.setName('kullanici')
        .setNameLocalization('en-US', 'user')
        .setDescription('Satın alım yapan müşteri.')
        .setDescriptionLocalization('en-US', 'The customer making the purchase.')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('fiyat')
        .setNameLocalization('en-US', 'price')
        .setDescription('Ödeme tutarı (Örn: 500 TL).')
        .setDescriptionLocalization('en-US', 'The payment amount (e.g.: 500 TL).')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('sunucu-id')
        .setNameLocalization('en-US', 'server-id')
        .setDescription('Müşterinin sunucu ID\'si.')
        .setDescriptionLocalization('en-US', 'The customer\'s server ID.')
        .setRequired(true)),
  async execute(interaction) {
    const customer = interaction.options.getUser('kullanici');
    const price = interaction.options.getString('fiyat');
    const serverId = interaction.options.getString('sunucu-id');

    // Encode parameters to store inside the customId (limit is 100 characters)
    const encodedPrice = encodeURIComponent(price);
    const customId = `purchaseModal:${customer.id}:${encodedPrice}:${serverId}`;

    const modal = new ModalBuilder()
      .setCustomId(customId)
      .setTitle('Satın Alım Detayları');

    const detailsInput = new TextInputBuilder()
      .setCustomId('hizmet-detay')
      .setLabel('Hizmet Detayları')
      .setPlaceholder('Örn: 3 aylık mesai botu kurulumu')
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const firstActionRow = new ActionRowBuilder().addComponents(detailsInput);
    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
  },
};

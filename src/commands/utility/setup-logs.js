const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, PermissionsBitField } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('log-kanalları-kur')
    .setDescription('Log kategorisi ve kanallarını otomatik olarak oluşturur.')
    .setDescriptionLocalization('en-US', 'Automatically sets up log category and channels.')
    .addRoleOption(option =>
      option.setName('rol')
        .setNameLocalization('en-US', 'role')
        .setDescription('Log kanallarını görmeye yetkili rol.')
        .setDescriptionLocalization('en-US', 'The role authorized to view the log channels.')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('giris-cikis-kanali')
        .setNameLocalization('en-US', 'welcome-channel')
        .setDescription('Giriş-Çıkış (Hoş geldin) mesajlarının gönderileceği kanal.')
        .setDescriptionLocalization('en-US', 'The channel where welcome/goodbye messages will be sent.'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const role = interaction.options.getRole('rol');
    const welcomeChannelInput = interaction.options.getChannel('giris-cikis-kanali');
    const guild = interaction.guild;

    try {
      // 1. Create Category with permissions restricting to the specified role & bot
      const category = await guild.channels.create({
        name: 'Restless Logs',
        type: ChannelType.GuildCategory,
        permissionOverwrites: [
          {
            id: guild.roles.everyone.id,
            deny: [PermissionsBitField.Flags.ViewChannel],
          },
          {
            id: role.id,
            allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory],
          },
          {
            id: interaction.client.user.id,
            allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.EmbedLinks],
          }
        ]
      });

      // 2. Create Message Log Channel inside the Category
      const logChannel = await guild.channels.create({
        name: 'mesaj-log',
        type: ChannelType.GuildText,
        parent: category.id
      });

      // 3. Setup Welcome/Goodbye Channel
      let welcomeChannelId = null;
      if (welcomeChannelInput) {
        welcomeChannelId = welcomeChannelInput.id;
      } else {
        // Create a default welcome channel in the guild (publicly viewable by everyone)
        const createdWelcome = await guild.channels.create({
          name: 'giriş-çıkış',
          type: ChannelType.GuildText,
          permissionOverwrites: [
            {
              id: guild.roles.everyone.id,
              allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory],
              deny: [PermissionsBitField.Flags.SendMessages]
            }
          ]
        });
        welcomeChannelId = createdWelcome.id;
      }

      // Save config to DB
      await GuildConfig.findOneAndUpdate(
        { guildId: guild.id },
        {
          logCategoryId: category.id,
          logChannelId: logChannel.id,
          logRoleId: role.id,
          welcomeChannelId: welcomeChannelId
        },
        { upsert: true, new: true }
      );

      await interaction.editReply({
        content: `✅ Log sistemi başarıyla kuruldu!\n` +
          `• Kategori: **${category.name}**\n` +
          `• Mesaj Log Kanalı: ${logChannel}\n` +
          `• Yetkili Rol: ${role}\n` +
          `• Giriş-Çıkış Kanalı: <#${welcomeChannelId}>`
      });

    } catch (error) {
      console.error('Log Setup Error:', error);
      await interaction.editReply({ content: '❌ Log kanalları oluşturulurken bir hata oluştu!' });
    }
  }
};

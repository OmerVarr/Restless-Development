module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // 1. Slash Commands
    if (interaction.isChatInputCommand()) {
      console.log(`[CMD] Received command: /${interaction.commandName} from ${interaction.user.tag}`);
      const command = client.commands.get(interaction.commandName);
      if (!command) {
        console.error(`[CMD] No command matching ${interaction.commandName} was found in client.commands.`);
        console.error(`[CMD] Available commands: ${[...client.commands.keys()].join(', ')}`);
        return;
      }

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(`[CMD] Error executing ${interaction.commandName}:`);
        console.error(error);
        try {
          const reply = { content: 'Bu komut çalıştırılırken bir hata oluştu!', ephemeral: true };
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(reply);
          } else {
            await interaction.reply(reply);
          }
        } catch (replyError) {
          console.error('[CMD] Failed to send error reply:', replyError);
        }
      }
    }
    
    // 2. Modal Submissions
    else if (interaction.isModalSubmit()) {
      const { customId } = interaction;
      
      if (customId.startsWith('purchaseModal:')) {
        await interaction.deferReply();
        const parts = customId.split(':');
        const customerId = parts[1];
        const price = decodeURIComponent(parts[2]);
        const serverId = parts[3];
        const details = interaction.fields.getTextInputValue('hizmet-detay');

        // Generate a random unique Order ID
        const orderId = `RD-${Math.floor(100000 + Math.random() * 900000)}`;

        const { EmbedBuilder } = require('discord.js');
        const GuildConfig = require('../models/GuildConfig');

        const embed = new EmbedBuilder()
          .setTitle('🛍️ Yeni Sipariş Kartı / New Purchase')
          .setDescription('Satın alım işlemi başarıyla kaydedildi.')
          .setColor(0x2ECC71)
          .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
          .addFields(
            { name: '👤 Müşteri (Customer)', value: `<@${customerId}>`, inline: true },
            { name: '🆔 Müşteri ID', value: `\`${customerId}\``, inline: true },
            { name: '🖥️ Müşteri Sunucu ID', value: `\`${serverId}\``, inline: true },
            { name: '💰 Ödeme Tutarı', value: `\`${price}\``, inline: true },
            { name: '🏷️ Sipariş ID', value: `\`${orderId}\``, inline: true },
            { name: '📅 Tarih', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
            { name: '📦 Hizmet Detayları', value: `${details}` }
          )
          .setTimestamp();

        // Reply to user
        await interaction.editReply({ embeds: [embed] });

        // Forward to logs channel if configured
        try {
          const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
          if (config && config.logChannelId) {
            const logChannel = interaction.guild.channels.cache.get(config.logChannelId);
            if (logChannel) {
              await logChannel.send({ embeds: [embed] });
            }
          }
        } catch (dbErr) {
          console.error('Error logging purchase to channel:', dbErr);
        }
      }
    }
  },
};

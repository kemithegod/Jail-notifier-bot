const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('guildMemberUpdate', async (oldMember, newMember) => {
  const jailRoleId = '1530056022826287244';
  const jailLogsChannelId = '1530057603957395589';

  const hadRole = oldMember.roles.cache.has(jailRoleId);
  const hasRole = newMember.roles.cache.has(jailRoleId);

  // diagnostic log - remove once this is working
  console.log(`[guildMemberUpdate] ${newMember.user.tag} | hadRole=${hadRole} hasRole=${hasRole}`);

  if (!hadRole && hasRole) {
    console.log(`[jail detected] sending message for ${newMember.user.tag}`);
    const channel = newMember.guild.channels.cache.get(jailLogsChannelId);
    if (!channel) {
      console.error(`[error] channel ${jailLogsChannelId} not found in cache`);
      return;
    }
    try {
      await channel.send({
        content: `<@${newMember.id}>`,
        embeds: [{
          title: "🚨 YOU'VE BEEN LOCKED THE FUCK OUT 🚨",
          description: "Should've handled your business before I had to handle it for you. The reason for your incarceration should be near this message.\n\nHead to https://discord.com/channels/1481764809677471954/1530057601746862090 to work your way out.",
          color: 16711680,
          image: { url: "https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExaXJmZ3gyc3E0a3Z4bjlxODE1b21mbmozaWVyaHAxZGJsMjZsdGY5aiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3og0IOa1X349KZ8E1i/giphy.gif" }
        }]
      });
      console.log(`[success] message sent`);
    } catch (err) {
      console.error(`[send error]`, err);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);

const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const jailRoleId = '1530056022826287244';
const jailLogsChannelId = '1530057603957395589';

const jailedUsers = new Set();

client.once('clientReady', async () => {
  console.log(`Logged in as ${client.user.tag}`);

  // Rebuild jailed-users state from actual server data on every boot
  for (const guild of client.guilds.cache.values()) {
    await guild.members.fetch();
    for (const member of guild.members.cache.values()) {
      if (member.roles.cache.has(jailRoleId)) {
        jailedUsers.add(member.id);
      }
    }
    console.log(`Cached ${guild.members.cache.size} members in ${guild.name}, ${jailedUsers.size} currently jailed`);
  }
});

client.on('guildMemberUpdate', async (oldMember, newMember) => {
  const isJailedNow = newMember.roles.cache.has(jailRoleId);
  const wasJailedBefore = jailedUsers.has(newMember.id);

  console.log(`[check] ${newMember.user.tag} | wasJailedBefore=${wasJailedBefore} isJailedNow=${isJailedNow}`);

  if (!wasJailedBefore && isJailedNow) {
    jailedUsers.add(newMember.id);
    console.log(`[jail detected] sending message for ${newMember.user.tag}`);

    const channel = newMember.guild.channels.cache.get(jailLogsChannelId);
    if (!channel) {
      console.error(`[error] channel ${jailLogsChannelId} not found`);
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

  } else if (wasJailedBefore && !isJailedNow) {
    jailedUsers.delete(newMember.id);
    console.log(`[unjailed] ${newMember.user.tag}`);
  }
});

client.login(process.env.DISCORD_TOKEN);

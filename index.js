const mc = require('minecraft-protocol');
const express = require("express");

let botPosition = { x: 0, y: 64, z: 0 };
let isConnected = false;
let moveInterval, jumpInterval;

function createBot() {
  console.log('🚀 Iniciando bot compatível com Minecraft 1.21.8...');

  const client = mc.createClient({
    host: 'migxsurvival.aternos.me',
    port: 56951,
    username: 'M1gxBW',
    version: '1.21.8'
  });

  client.on('connect', () => {
    console.log('✅ Conectado com sucesso ao servidor Minecraft 1.21.8!');
  });

  client.on('login', () => {
    console.log('✅ Login realizado! Bot ativo no servidor');
    isConnected = true;

    startBotBehaviors(client);
  });

  client.on('position', (packet) => {
    botPosition.x = packet.x;
    botPosition.y = packet.y;
    botPosition.z = packet.z;
  });

  client.on('disconnect', (packet) => {
    console.log('🔌 Desconectado:', packet.reason);
    isConnected = false;
    stopBotBehaviors();
  });

  client.on('end', (reason) => {
    console.log('🔚 Conexão encerrada:', reason);
    isConnected = false;
    stopBotBehaviors();

    // Reconectar após 3 segundos
    setTimeout(() => {
      console.log('🔄 Tentando reconectar...');
      createBot();
    }, 3000);
  });

  client.on('error', (err) => {
    console.log('❌ Erro:', err.message);
    isConnected = false;
  });

  client.on('packet', (data, meta) => {
    if (meta.name === 'keep_alive') {
      try {
        client.write('keep_alive', { keepAliveId: data.keepAliveId });
      } catch (err) {
        console.log('❌ Erro ao responder keep_alive:', err.message);
      }
    }
  });
}

function startBotBehaviors(client) {
  if (!isConnected) return;

  console.log('🤖 Iniciando comportamentos do bot...');

  // Movimento aleatório a cada 2 segundos
  moveInterval = setInterval(() => {
    if (!isConnected) return;

    const offsetX = (Math.random() - 0.5) * 8;
    const offsetZ = (Math.random() - 0.5) * 8;

    botPosition.x += offsetX;
    botPosition.z += offsetZ;

    try {
      client.write('position', {
        x: botPosition.x,
        y: botPosition.y,
        z: botPosition.z,
        onGround: true
      });
      console.log(`🚶 Movendo para: ${botPosition.x.toFixed(1)}, ${botPosition.y.toFixed(1)}, ${botPosition.z.toFixed(1)}`);
    } catch (err) {
      console.log('Erro no movimento:', err.message);
    }
  }, 2000);

  // Pular ocasionalmente
  jumpInterval = setInterval(() => {
    if (!isConnected) return;

    try {
      console.log('🦘 Bot pulando!');
      botPosition.y += 0.5;
      client.write('position', {
        x: botPosition.x,
        y: botPosition.y,
        z: botPosition.z,
        onGround: false
      });

      setTimeout(() => {
        botPosition.y -= 0.5;
        client.write('position', {
          x: botPosition.x,
          y: botPosition.y,
          z: botPosition.z,
          onGround: true
        });
      }, 300);
    } catch (err) {
      console.log('Erro no pulo:', err.message);
    }
  }, 5000);
}

function stopBotBehaviors() {
  clearInterval(moveInterval);
  clearInterval(jumpInterval);
}

// Express server pra manter Replit acordado
const app = express();
app.get("/", (req, res) => res.send("Bot online!"));
app.listen(3000, () => console.log("Servidor rodando na porta 3000"));

createBot();

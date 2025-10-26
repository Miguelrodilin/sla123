const mc = require('minecraft-protocol');

let botPosition = { x: 0, y: 64, z: 0 };
let isConnected = false;

function createBot() {
  console.log('🚀 Iniciando bot compatível com Minecraft 1.21.8...');
  
  const client = mc.createClient({
    host: 'Minecraftaddonsteste.aternos.me',
    port: 46871,
    username: 'Zpzinho_Bot',
    version: '1.21.8'
  });

  client.on('connect', () => {
    console.log('✅ Conectado com sucesso ao servidor Minecraft 1.21.8!');
  });

  client.on('login', (packet) => {
    console.log('✅ Login realizado! Bot ativo no servidor');
    isConnected = true;
    
    // Iniciar comportamentos do bot após 2 segundos
    setTimeout(() => {
      startBotBehaviors(client);
    }, 2000);
    
    // Manter ativo por 40 segundos (como no original)
    setTimeout(() => {
      console.log('⏰ Tempo limite atingido, desconectando...');
      client.end('Sessão do bot finalizada');
    }, 40000);
  });

  client.on('position', (packet) => {
    // Atualizar posição do bot
    botPosition.x = packet.x;
    botPosition.y = packet.y;
    botPosition.z = packet.z;
  });

  client.on('disconnect', (packet) => {
    console.log('🔌 Desconectado:', packet.reason);
    isConnected = false;
  });

  client.on('end', (reason) => {
    console.log('🔚 Conexão encerrada:', reason);
    isConnected = false;
    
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
    // Responder keep-alive para manter conexão
    if (meta.name === 'keep_alive') {
      client.write('keep_alive', {
        keepAliveId: data.keepAliveId
      });
    }
  });
}

function startBotBehaviors(client) {
  if (!isConnected) return;
  
  console.log('🤖 Iniciando comportamentos do bot...');
  
  // Movimento aleatório a cada 2 segundos
  const moveInterval = setInterval(() => {
    if (!isConnected) {
      clearInterval(moveInterval);
      return;
    }
    
    // Movimento aleatório como no código original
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
  
  // Pular ocasionalmente (como no original)
  const jumpInterval = setInterval(() => {
    if (!isConnected) {
      clearInterval(jumpInterval);
      return;
    }
    
    try {
      // Simular pulo alterando Y temporariamente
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

createBot();
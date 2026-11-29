// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-817a2edea891.js');self.addEventListener('install',()=>self.skipWaiting());
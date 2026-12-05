// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e2cd853aad07.js');self.addEventListener('install',()=>self.skipWaiting());
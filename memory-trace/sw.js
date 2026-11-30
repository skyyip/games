// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-23ba2cb4534e.js');self.addEventListener('install',()=>self.skipWaiting());
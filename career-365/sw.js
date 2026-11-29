// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-efab8eecaef3.js');self.addEventListener('install',()=>self.skipWaiting());
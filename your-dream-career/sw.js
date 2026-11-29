// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b7080eb05dac.js');self.addEventListener('install',()=>self.skipWaiting());
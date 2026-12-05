// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-41037f38b397.js');self.addEventListener('install',()=>self.skipWaiting());
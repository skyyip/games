// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f318721b5019.js');self.addEventListener('install',()=>self.skipWaiting());
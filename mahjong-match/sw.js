// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bb14e803bd48.js');self.addEventListener('install',()=>self.skipWaiting());
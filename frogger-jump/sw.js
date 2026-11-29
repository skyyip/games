// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-803dbee903fc.js');self.addEventListener('install',()=>self.skipWaiting());
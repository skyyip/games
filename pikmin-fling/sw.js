// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1492edb0db36.js');self.addEventListener('install',()=>self.skipWaiting());
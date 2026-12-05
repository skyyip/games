// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-79f41ee45669.js');self.addEventListener('install',()=>self.skipWaiting());
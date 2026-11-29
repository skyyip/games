// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6066c6fd284d.js');self.addEventListener('install',()=>self.skipWaiting());
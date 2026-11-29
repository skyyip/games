// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ea6847919c90.js');self.addEventListener('install',()=>self.skipWaiting());
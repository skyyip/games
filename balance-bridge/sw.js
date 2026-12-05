// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7acebb2c4acd.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0560d350943e.js');self.addEventListener('install',()=>self.skipWaiting());
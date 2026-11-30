// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9c379c87e916.js');self.addEventListener('install',()=>self.skipWaiting());
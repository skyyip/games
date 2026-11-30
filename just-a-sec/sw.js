// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-452310528488.js');self.addEventListener('install',()=>self.skipWaiting());
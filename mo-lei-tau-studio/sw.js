// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-53d056470d06.js');self.addEventListener('install',()=>self.skipWaiting());
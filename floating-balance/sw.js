// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-41b6b14babf7.js');self.addEventListener('install',()=>self.skipWaiting());
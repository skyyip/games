// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e086ef58dac5.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-24e60d647eda.js');self.addEventListener('install',()=>self.skipWaiting());
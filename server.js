const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js'); // Импорт Supabase
const app = express();

// Позволяем загружать картинки (аватарки) до 50 МБ
app.use(express.json({ limit: '50mb' }));

// Раздаём статические файлы (index.html, sw.js, manifest.json)
app.use(express.static(__dirname));

// Подключение к Supabase (URL БЕЗ /rest/v1/ в конце!)
const supabase = createClient(
  'https://vfdacuprflxzxbfnrnkd.supabase.co', 
  'sb_secret_KNUpYHvBb7y0E4aeXjlMzA_fyz6e3lE' 
);

// Загрузка базы данных из Supabase
app.get('/api/db', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('unogram_db')
      .select('data')
      .eq('id', 1)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = строка не найдена (это нормально при первом запуске)
      throw error;
    }

    res.json(data ? data.data : null);
  } catch (err) {
    console.error('Ошибка загрузки:', err);
    res.status(500).json({ error: err.message });
  }
});

// Сохранение базы данных в Supabase
app.post('/api/db', async (req, res) => {
  try {
    const { error } = await supabase
      .from('unogram_db')
      .upsert({ id: 1, data: req.body }, { onConflict: 'id' });

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('Ошибка сохранения:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
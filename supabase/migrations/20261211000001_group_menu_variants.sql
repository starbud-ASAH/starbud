update public.menu as menu_item
set variants = jsonb_build_array(
  jsonb_build_object(
    'name', 'Varian',
    'options', (
      select jsonb_agg(
        jsonb_build_object(
          'name', legacy_option.value ->> 'name',
          'priceAdjustment',
            (legacy_option.value ->> 'price')::bigint - menu_item.harga
        )
        order by legacy_option.ordinality
      )
      from jsonb_array_elements(menu_item.variants)
        with ordinality as legacy_option(value, ordinality)
    )
  )
)
where jsonb_typeof(menu_item.variants) = 'array'
  and case
    when jsonb_typeof(menu_item.variants) = 'array' then
      jsonb_array_length(menu_item.variants) > 0
      and (menu_item.variants -> 0) ? 'price'
    else false
  end;
